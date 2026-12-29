// 05　方阵转置，为什么只交换一半
#include <iostream>
#include <cstring>
#include <cmath>
using namespace std;
int main(){
    int a[3][3]={{1,2,3},{4,5,6},{7,8,9}};
    for(int i=0;i<3;++i)
        for(int j=0;j<i;++j){
            int t=a[i][j];
            a[i][j]=a[j][i];
            a[j][i]=t;
        }
    for(auto &row:a) for(int x:row) cout<<x<<" ";
    return 0;
}
